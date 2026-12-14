import { prisma } from "@/lib/db";
import { datesMatch } from "./date";
import type { StudentDetailsLookup } from "./schema";

export async function lookupStudentDetails(input: StudentDetailsLookup) {
  const matchingEducations = await prisma.candidate_Education.findMany({
    where: {
      universityRoll: { equals: input.universityRollNo, mode: "insensitive" },
      candidate: { phone: input.mobileNo },
    },
    select: {
      candidateId: true,
      candidate: { select: { dateOfBirth: true } },
    },
  });

  const candidateIds = [
    ...new Set(
      matchingEducations
        .filter(({ candidate }) =>
          datesMatch(input.dateOfBirth, candidate.dateOfBirth),
        )
        .map(({ candidateId }) => candidateId),
    ),
  ];

  if (candidateIds.length > 1) return { kind: "ambiguous" as const };

  if (candidateIds.length === 1) {
    const candidate = await prisma.candidate_Personal.findUnique({
      where: { id: candidateIds[0] },
      select: {
        name: true,
        email: true,
        phone: true,
        fatherName: true,
        gender: true,
        dateOfBirth: true,
        profilePhoto: true,
        candidateEducations: {
          select: {
            universityRoll: true,
            collegeRoll: true,
            grade: true,
            marks: true,
            collegeFee: true,
            duration: true,
            course: true,
            domainOrMainSubject: true,
            mjcSubject: true,
            college: {
              select: {
                name: true,
                code: true,
                university: { select: { name: true } },
              },
            },
            collegeSession: { select: { name: true } },
          },
        },
        candidateCertifications: {
          select: {
            certificationName: true,
            certificateNumber: true,
            issuedAt: true,
            expiresAt: true,
          },
        },
        candidatePayments: {
          select: {
            amount: true,
            currency: true,
            status: true,
            verifiedAt: true,
          },
        },
      },
    });

    if (!candidate) return { kind: "not_found" as const };

    return {
      kind: "found" as const,
      data: {
        source: "candidate" as const,
        personal: {
          name: candidate.name,
          email: candidate.email,
          mobileNo: candidate.phone,
          fatherName: candidate.fatherName,
          gender: candidate.gender,
          dateOfBirth: candidate.dateOfBirth,
          profilePhoto: candidate.profilePhoto,
        },
        education: candidate.candidateEducations.map((education) => ({
          universityRollNo: education.universityRoll,
          collegeRollNo: education.collegeRoll,
          course: education.course,
          domainOrMainSubject: education.domainOrMainSubject,
          mjcSubject: education.mjcSubject,
          grade: education.grade,
          marks: education.marks,
          duration: education.duration,
          collegeFee: education.collegeFee,
          college: {
            name: education.college.name,
            code: education.college.code,
          },
          university: education.college.university.name.replaceAll("_", " "),
          session: education.collegeSession.name,
        })),
        certifications: candidate.candidateCertifications.map(
          (certificate) => ({
            certificationName: certificate.certificationName,
            certificateNumber: certificate.certificateNumber,
            issuedAt: certificate.issuedAt.toISOString(),
            expiresAt: certificate.expiresAt.toISOString(),
          }),
        ),
        payments: candidate.candidatePayments.map((payment) => ({
          amount: payment.amount,
          currency: payment.currency,
          status: payment.status,
          verifiedAt: payment.verifiedAt?.toISOString() ?? null,
        })),
      },
    };
  }

  const legacy = await prisma.old_Student_Record.findFirst({
    where: {
      universityRollNo: { equals: input.universityRollNo, mode: "insensitive" },
    },
    select: {
      name: true,
      fatherName: true,
      courseName: true,
      universityRollNo: true,
      marks: true,
      registrationNo: true,
      collegeName: true,
      mobileNo: true,
      emailId: true,
      dob: true,
      gender: true,
      honoursSubject: true,
      topic: true,
      grade: true,
      semester: true,
      programHrs: true,
      certificateNo: true,
      issueDate: true,
    },
  });

  if (
    !legacy ||
    legacy.mobileNo.trim() !== input.mobileNo ||
    !datesMatch(input.dateOfBirth, legacy.dob)
  ) {
    return { kind: "not_found" as const };
  }

  return {
    kind: "found" as const,
    data: {
      source: "legacy" as const,
      personal: {
        name: legacy.name,
        email: legacy.emailId,
        mobileNo: legacy.mobileNo,
        fatherName: legacy.fatherName,
        gender: legacy.gender,
        dateOfBirth: legacy.dob,
        profilePhoto: null,
      },
      education: [
        {
          universityRollNo: legacy.universityRollNo,
          registrationNo: legacy.registrationNo,
          course: legacy.courseName,
          domainOrMainSubject: legacy.honoursSubject,
          honoursSubject: legacy.honoursSubject,
          topic: legacy.topic,
          marks: legacy.marks,
          grade: legacy.grade,
          semester: legacy.semester,
          programHrs: legacy.programHrs,
          college: { name: legacy.collegeName },
        },
      ],
      certifications: [
        {
          certificateNumber: legacy.certificateNo,
          issuedAt: legacy.issueDate.toISOString(),
        },
      ],
      payments: [],
    },
  };
}
